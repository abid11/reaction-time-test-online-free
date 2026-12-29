import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, Crosshair, RotateCcw, Share2 } from 'lucide-react';
import { HistoryEntry } from '../types';
import { playTone } from '../utils/audio';
import {
  calculateAverage,
  calculateMedian,
  calculateStdDev,
  getRankForMs,
} from '../utils/stats';

type AimPhase = 'idle' | 'playing' | 'summary';

interface AimTrainerProps {
  soundEnabled: boolean;
  onSaveSession: (entry: HistoryEntry) => void;
}

const TARGET_PRESETS = [15, 20, 30] as const;

export function AimTrainer({ soundEnabled, onSaveSession }: AimTrainerProps) {
  const [targetTotal, setTargetTotal] = useState<number>(20);
  const [phase, setPhase] = useState<AimPhase>('idle');
  const [hitTimes, setHitTimes] = useState<number[]>([]);
  const [misses, setMisses] = useState<number>(0);
  const [targetPos, setTargetPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [copied, setCopied] = useState(false);

  const arenaRef = useRef<HTMLDivElement | null>(null);
  const spawnTimeRef = useRef<number>(0);
  const soundRef = useRef<boolean>(soundEnabled);
  soundRef.current = soundEnabled;

  const pickNextPosition = useCallback((prevX: number, prevY: number) => {
    // Keep target comfortably inside the arena (12%–88% X, 16%–84% Y)
    let x = 50;
    let y = 50;
    for (let attempt = 0; attempt < 8; attempt++) {
      x = 12 + Math.random() * 76;
      y = 16 + Math.random() * 68;
      const dist = Math.hypot(x - prevX, y - prevY);
      if (dist > 18) break;
    }
    return { x, y };
  }, []);

  const startGame = useCallback(() => {
    setHitTimes([]);
    setMisses(0);
    setCopied(false);
    const next = pickNextPosition(50, 50);
    setTargetPos(next);
    setPhase('playing');
    playTone('start', soundRef.current);
    spawnTimeRef.current = performance.now();
  }, [pickNextPosition]);

  // Reset if user switches preset while idle
  useEffect(() => {
    if (phase === 'playing') {
      setPhase('idle');
      setHitTimes([]);
      setMisses(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetTotal]);

  const handleTargetHit = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const now = performance.now();
    const elapsed = Math.max(40, Math.round(now - spawnTimeRef.current));
    const nextHits = [...hitTimes, elapsed];
    setHitTimes(nextHits);

    if (nextHits.length >= targetTotal) {
      const totalClicks = nextHits.length + misses;
      const accuracyPct = Math.round((nextHits.length / totalClicks) * 100);
      const avgMs = calculateAverage(nextHits);
      const bestMs = Math.min(...nextHits);
      const medianMs = calculateMedian(nextHits);
      const consistencyMs = calculateStdDev(nextHits);

      setPhase('summary');
      playTone('complete', soundRef.current);

      onSaveSession({
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
        mode: 'aim',
        averageMs: avgMs,
        bestMs,
        medianMs,
        consistencyMs,
        rounds: nextHits,
        accuracyPct,
        targetCount: targetTotal,
      });
    } else {
      playTone('hit', soundRef.current);
      setTargetPos((prev) => pickNextPosition(prev.x, prev.y));
      spawnTimeRef.current = performance.now();
    }
  };

  const handleArenaMiss = () => {
    if (phase !== 'playing') return;
    setMisses((m) => m + 1);
    playTone('miss', soundRef.current);
  };

  const avgMs = hitTimes.length > 0 ? calculateAverage(hitTimes) : 0;
  const bestMs = hitTimes.length > 0 ? Math.min(...hitTimes) : 0;
  const medianMs = hitTimes.length > 0 ? calculateMedian(hitTimes) : 0;
  const consistencyMs = hitTimes.length > 0 ? calculateStdDev(hitTimes) : 0;
  const totalAttempts = hitTimes.length + misses;
  const accuracyPct = totalAttempts > 0 ? Math.round((hitTimes.length / totalAttempts) * 100) : 100;
  const totalTimeSec = (hitTimes.reduce((a, b) => a + b, 0) / 1000).toFixed(2);
  const rank = getRankForMs(Math.max(120, Math.round(avgMs * 0.45)));

  const buildShareText = () =>
    `Aim Trainer (${targetTotal} targets)\n` +
    `Avg per target: ${avgMs} ms | Accuracy: ${accuracyPct}% | Best hit: ${bestMs} ms | Total: ${totalTimeSec}s\n` +
    `Try it free: https://reaction-time-test-online-free.vercel.app/`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(buildShareText());
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Ignore
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My Aim Trainer Result',
          text: buildShareText(),
          url: 'https://reaction-time-test-online-free.vercel.app/',
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopy();
  };

  return (
    <div className="space-y-4">
      {/* Compact Aim toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span>Targets:</span>
          <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/70 dark:bg-slate-800/80">
            {TARGET_PRESETS.map((count) => (
              <button
                key={count}
                type="button"
                onClick={() => setTargetTotal(count)}
                className={`px-3 py-1 rounded-md text-xs font-mono font-medium transition-colors whitespace-nowrap shrink-0 ${
                  targetTotal === count
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {count}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
          <span>
            Hits: <strong className="text-slate-900 dark:text-slate-100">{hitTimes.length}</strong>/{targetTotal}
          </span>
          <span>
            Misses: <strong className="text-slate-900 dark:text-slate-100">{misses}</strong>
          </span>
          {phase === 'playing' && (
            <button
              type="button"
              onClick={() => setPhase('idle')}
              className="font-sans underline underline-offset-4 hover:text-slate-900 dark:hover:text-white"
            >
              Stop
            </button>
          )}
        </div>
      </div>

      {/* Stage */}
      {phase === 'summary' ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Aim Trainer Complete · {targetTotal} Targets
              </p>
              <div className="flex items-baseline gap-2.5 mt-1">
                <span className="text-5xl sm:text-6xl font-mono font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
                  {avgMs}
                </span>
                <span className="text-lg font-mono text-slate-500 dark:text-slate-400">
                  ms / target
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5">
                Completed in {totalTimeSec}s with {accuracyPct}% accuracy ({misses} miss
                {misses === 1 ? '' : 'es'}). Speed tier: {rank.label}.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={startGame}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Play Again
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Fastest Hit</p>
              <p className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
                {bestMs}
                <span className="text-xs text-slate-500 ml-1">ms</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Median</p>
              <p className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
                {medianMs}
                <span className="text-xs text-slate-500 ml-1">ms</span>
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Accuracy</p>
              <p className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
                {accuracyPct}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Consistency (SD)</p>
              <p className="text-2xl font-mono font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
                ±{consistencyMs}
                <span className="text-xs text-slate-500 ml-1">ms</span>
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div
          ref={arenaRef}
          onPointerDown={handleArenaMiss}
          className={`arena-no-select relative w-full min-h-[320px] sm:min-h-[380px] rounded-xl border overflow-hidden transition-colors ${
            phase === 'playing'
              ? 'bg-slate-900 dark:bg-[#0B101A] border-slate-700 cursor-crosshair'
              : 'bg-blue-700 hover:bg-blue-700/95 dark:bg-blue-700 dark:hover:bg-blue-600 border-blue-800 dark:border-blue-500 text-white'
          }`}
        >
          {phase === 'idle' && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                startGame();
              }}
              className="absolute inset-0 w-full h-full flex flex-col items-center justify-center text-center px-6 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
            >
              <Crosshair className="w-12 h-12 sm:w-14 sm:h-14 mb-4 opacity-95" aria-hidden="true" />
              <span className="text-2xl sm:text-4xl font-bold tracking-tight">
                Start Aim Trainer
              </span>
              <span className="text-sm sm:text-base text-blue-100 mt-3 max-w-md">
                Hit {targetTotal} targets as quickly and accurately as possible. Combines visual detection with cursor precision.
              </span>
            </button>
          )}

          {phase === 'playing' && (
            <>
              {/* Subtle calibration crosshair grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
              />
              <button
                type="button"
                onPointerDown={handleTargetHit}
                aria-label={`Hit target ${hitTimes.length + 1} of ${targetTotal}`}
                style={{
                  left: `${targetPos.x}%`,
                  top: `${targetPos.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
                className="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white active:scale-95 transition-transform"
              >
                <span className="w-full h-full rounded-full bg-emerald-500 border-[3px] border-white flex items-center justify-center shadow-lg">
                  <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white flex items-center justify-center">
                    <span className="w-3.5 h-3.5 rounded-full bg-emerald-600" />
                  </span>
                </span>
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
