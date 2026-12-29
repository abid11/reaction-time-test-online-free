import { estimatePercentile, POPULATION_MEAN_MS, POPULATION_SD_MS } from '../utils/stats';

interface PercentileChartProps {
  userMs: number | null;
}

export function PercentileChart({ userMs }: PercentileChartProps) {
  const width = 560;
  const height = 165;
  const padLeft = 20;
  const padRight = 20;
  const padTop = 26;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const minMs = 110;
  const maxMs = 390;

  const xOf = (ms: number) => {
    const clamped = Math.min(maxMs, Math.max(minMs, ms));
    return padLeft + ((clamped - minMs) / (maxMs - minMs)) * plotW;
  };

  const pdf = (ms: number) => {
    const z = (ms - POPULATION_MEAN_MS) / POPULATION_SD_MS;
    return Math.exp(-0.5 * z * z);
  };

  const points: Array<{ ms: number; x: number; y: number }> = [];
  const steps = 80;
  for (let i = 0; i <= steps; i++) {
    const ms = minMs + ((maxMs - minMs) * i) / steps;
    points.push({
      ms,
      x: xOf(ms),
      y: padTop + plotH - pdf(ms) * (plotH - 8),
    });
  }

  const lineD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ');
  const fullAreaD = `${lineD} L ${xOf(maxMs).toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${xOf(minMs).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  // Shaded area slower than user (percent of people you beat)
  let beatAreaD = '';
  if (userMs !== null) {
    const clampedUser = Math.min(maxMs, Math.max(minMs, userMs));
    const userPoints = points.filter((p) => p.ms >= clampedUser);
    const startX = xOf(clampedUser);
    const startY = padTop + plotH - pdf(clampedUser) * (plotH - 8);
    const tail = userPoints.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
    beatAreaD = `M ${startX.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${startX.toFixed(1)} ${startY.toFixed(1)} ${tail} L ${xOf(maxMs).toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;
  }

  const ticks = [150, 200, 250, 300, 350];
  const percentile = userMs !== null ? estimatePercentile(userMs) : null;

  return (
    <div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto"
        role="img"
        aria-label="Estimated human reaction time distribution curve"
      >
        <path d={fullAreaD} className="fill-slate-100 dark:fill-slate-800/60" />
        {beatAreaD && (
          <path d={beatAreaD} className="fill-blue-500/20 dark:fill-blue-400/20" />
        )}
        <path
          d={lineD}
          fill="none"
          className="stroke-slate-500 dark:stroke-slate-400"
          strokeWidth="1.75"
        />

        {/* Baseline */}
        <line
          x1={padLeft}
          y1={padTop + plotH}
          x2={width - padRight}
          y2={padTop + plotH}
          className="stroke-slate-200 dark:stroke-slate-800"
          strokeWidth="1"
        />

        {/* Ticks */}
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={xOf(t)}
              y1={padTop + plotH}
              x2={xOf(t)}
              y2={padTop + plotH + 4}
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="1"
            />
            <text
              x={xOf(t)}
              y={height - 10}
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
            >
              {t} ms
            </text>
          </g>
        ))}

        {/* User marker */}
        {userMs !== null && (
          <g>
            <line
              x1={xOf(userMs)}
              y1={padTop - 2}
              x2={xOf(userMs)}
              y2={padTop + plotH}
              className="stroke-blue-600 dark:stroke-blue-400"
              strokeWidth="2"
            />
            <circle
              cx={xOf(userMs)}
              cy={padTop + plotH - pdf(Math.min(maxMs, Math.max(minMs, userMs))) * (plotH - 8)}
              r="4.5"
              className="fill-blue-600 dark:fill-blue-400 stroke-white dark:stroke-[#0F141E]"
              strokeWidth="2"
            />
            <text
              x={xOf(userMs)}
              y={padTop - 9}
              textAnchor={userMs < 155 ? 'start' : userMs > 345 ? 'end' : 'middle'}
              className="fill-blue-700 dark:fill-blue-300 text-[11px] font-mono font-semibold"
            >
              You: {userMs} ms
            </text>
          </g>
        )}
      </svg>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
        {userMs !== null && percentile !== null
          ? `Shaded region shows the estimated ~${percentile}% of browser-tested users slower than ${userMs} ms (reference mean 250 ms, SD 45 ms).`
          : 'Estimated adult browser distribution (mean 250 ms, SD 45 ms). Complete a test to place your marker.'}
      </p>
    </div>
  );
}
