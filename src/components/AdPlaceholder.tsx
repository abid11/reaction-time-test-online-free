interface AdPlaceholderProps {
  slotLabel?: string;
  format?: 'banner' | 'rectangle' | 'inline';
  className?: string;
}

export function AdPlaceholder({
  slotLabel = 'AdSense Display Unit',
  format = 'banner',
  className = '',
}: AdPlaceholderProps) {
  const heightClass =
    format === 'rectangle'
      ? 'min-h-[250px]'
      : format === 'inline'
        ? 'min-h-[110px]'
        : 'min-h-[90px]';

  return (
    <aside
      aria-label="Advertisement"
      className={`w-full rounded-lg border border-dashed border-slate-300/90 dark:border-slate-700/80 bg-slate-100/60 dark:bg-slate-900/40 flex flex-col items-center justify-center px-4 py-3 text-center ${heightClass} ${className}`}
    >
      <span className="text-[11px] tracking-wide text-slate-500 dark:text-slate-400">
        Advertisement
      </span>
      <span className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 font-mono">
        {slotLabel}
      </span>
    </aside>
  );
}
