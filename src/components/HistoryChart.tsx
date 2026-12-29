import { useState } from 'react';
import { HistoryEntry } from '../types';
import { formatShortDate, POPULATION_MEAN_MS } from '../utils/stats';

interface HistoryChartProps {
  entries: HistoryEntry[];
}

export function HistoryChart({ entries }: HistoryChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Show oldest -> newest left to right, max last 20 entries
  const data = [...entries].slice(0, 20).reverse();

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center rounded-lg border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/40">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
          No recorded sessions yet
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm">
          Complete a 5-round reflex test or an Aim Trainer run to plot your progress locally.
        </p>
      </div>
    );
  }

  const width = 680;
  const height = 220;
  const padLeft = 46;
  const padRight = 20;
  const padTop = 20;
  const padBottom = 34;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const values = data.map((d) => d.averageMs);
  const minVal = Math.max(80, Math.min(...values, POPULATION_MEAN_MS) - 25);
  const maxVal = Math.max(...values, POPULATION_MEAN_MS) + 25;
  const range = Math.max(40, maxVal - minVal);

  const getX = (i: number) =>
    data.length === 1 ? padLeft + plotW / 2 : padLeft + (i / (data.length - 1)) * plotW;

  const getY = (val: number) => padTop + ((val - minVal) / range) * plotH;
  // Invert so faster (lower ms) is HIGHER on the chart
  const getYFastTop = (val: number) => padTop + plotH - ((maxVal - val) / range) * plotH;
  // Actually plot lower ms lower or higher? Standard charts put lower ms higher as "faster/better" OR standard numeric axis (lower value lower). Numeric axis is clearer for ms scientists so people immediately read 180 below 250! Let's use standard numeric axis (lower y = larger ms at top? Wait: SVG y=0 is top, so maxVal at top, minVal at bottom).
  const yOf = (val: number) => padTop + plotH - ((val - minVal) / range) * plotH;
  void getY;
  void getYFastTop;

  const pathD = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${yOf(d.averageMs).toFixed(1)}`)
    .join(' ');

  const areaD =
    data.length > 1
      ? `${pathD} L ${getX(data.length - 1).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${getX(0).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : '';

  const tickCount = 4;
  const yTicks = Array.from({ length: tickCount + 1 }, (_, i) =>
    Math.round(minVal + (range * i) / tickCount)
  );

  const activeEntry = hoveredIdx !== null ? data[hoveredIdx] : null;
  const benchY = yOf(POPULATION_MEAN_MS);

  return (
    <div className="relative">
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[420px] select-none"
          role="img"
          aria-label="Reaction time session history chart in milliseconds"
        >
          {/* Horizontal grid lines */}
          {yTicks.map((t) => {
            const y = yOf(t);
            return (
              <g key={t}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="1"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                >
                  {t}
                </text>
              </g>
            );
          })}

          {/* 250ms population reference line */}
          {benchY >= padTop && benchY <= padTop + plotH && (
            <g>
              <line
                x1={padLeft}
                y1={benchY}
                x2={width - padRight}
                y2={benchY}
                className="stroke-slate-400 dark:stroke-slate-600"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <text
                x={width - padRight}
                y={benchY - 5}
                textAnchor="end"
                className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
              >
                Avg 250 ms
              </text>
            </g>
          )}

          {/* Subtle area */}
          {areaD && (
            <path d={areaD} className="fill-blue-500/8 dark:fill-blue-400/10" />
          )}

          {/* Main series line */}
          {data.length > 1 && (
            <path
              d={pathD}
              fill="none"
              className="stroke-blue-600 dark:stroke-blue-400"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )}

          {/* Hover vertical guide */}
          {hoveredIdx !== null && (
            <line
              x1={getX(hoveredIdx)}
              y1={padTop}
              x2={getX(hoveredIdx)}
              y2={padTop + plotH}
              className="stroke-blue-500/40"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          )}

          {/* Data points */}
          {data.map((d, i) => {
            const cx = getX(i);
            const cy = yOf(d.averageMs);
            const isHovered = hoveredIdx === i;
            const dotClass =
              d.mode === 'aim'
                ? 'fill-emerald-600 dark:fill-emerald-400'
                : d.mode === 'spacebar'
                  ? 'fill-indigo-600 dark:fill-indigo-400'
                  : 'fill-blue-600 dark:fill-blue-400';

            return (
              <g
                key={d.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                onFocus={() => setHoveredIdx(i)}
                onBlur={() => setHoveredIdx(null)}
                tabIndex={0}
                aria-label={`Session ${i + 1}: ${d.averageMs} ms average, ${d.mode} mode`}
              >
                <circle cx={cx} cy={cy} r={14} fill="transparent" />
                <circle
                  cx={cx}
                  cy={cy}
                  r={isHovered ? 5.5 : 3.75}
                  className={`${dotClass} stroke-white dark:stroke-[#0F141E] transition-transform`}
                  strokeWidth="2"
                />
                {(i === 0 || i === data.length - 1 || data.length <= 8 || isHovered) && (
                  <text
                    x={cx}
                    y={height - 10}
                    textAnchor="middle"
                    className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
                  >
                    #{i + 1}
                  </text>
                )}
              </g>
            );
          })}

          {/* Axis unit label */}
          <text
            x={padLeft - 8}
            y={padTop - 8}
            textAnchor="end"
            className="fill-slate-400 dark:fill-slate-500 text-[9px] font-mono"
          >
            ms
          </text>
        </svg>
      </div>

      {/* Interactive readout line */}
      <div className="mt-2 min-h-[24px] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
        {activeEntry ? (
          <span className="text-slate-800 dark:text-slate-200">
            {activeEntry.averageMs} ms avg · Best {activeEntry.bestMs} ms ·{' '}
            {activeEntry.mode === 'aim'
              ? `Aim (${activeEntry.accuracyPct ?? 100}% acc)`
              : activeEntry.mode === 'spacebar'
                ? 'Spacebar'
                : 'Click/Tap'}{' '}
            · {formatShortDate(activeEntry.timestamp)}
          </span>
        ) : (
          <span>Hover or focus any point to inspect session details. Lower ms is faster.</span>
        )}
        <div className="flex items-center gap-3 text-[11px] font-sans">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-blue-600 dark:bg-blue-400" aria-hidden="true" />
            Click/Tap
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-400" aria-hidden="true" />
            Spacebar
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" aria-hidden="true" />
            Aim
          </span>
        </div>
      </div>
    </div>
  );
}
