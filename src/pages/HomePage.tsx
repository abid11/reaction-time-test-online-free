import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Keyboard,
  MousePointerClick,
  Crosshair,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { HistoryEntry, TestMode } from '../types';
import { ReactionArena } from '../components/ReactionArena';
import { AimTrainer } from '../components/AimTrainer';
import { HistoryChart } from '../components/HistoryChart';
import { PercentileChart } from '../components/PercentileChart';
import { AdPlaceholder } from '../components/AdPlaceholder';
import { HOME_FAQS } from '../data/faqs';
import { ALL_ARTICLES } from '../data/blogIndex';
import { formatShortDate, getRankForMs } from '../utils/stats';

interface HomePageProps {
  history: HistoryEntry[];
  soundEnabled: boolean;
  onToggleSound: () => void;
  onSaveSession: (entry: HistoryEntry) => void;
  onClearHistory: () => void;
  onNavigate: (path: string) => void;
}

export function HomePage({
  history,
  soundEnabled,
  onToggleSound,
  onSaveSession,
  onClearHistory,
  onNavigate,
}: HomePageProps) {
  const [mode, setMode] = useState<TestMode>('click');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [confirmClear, setConfirmClear] = useState(false);

  const reflexHistory = history.filter((e) => e.mode !== 'aim');
  const latestReflex = reflexHistory[0] ?? null;
  const bestOverall =
    reflexHistory.length > 0 ? Math.min(...reflexHistory.map((e) => e.bestMs)) : null;
  const avgAllReflex =
    reflexHistory.length > 0
      ? Math.round(
          reflexHistory.reduce((acc, e) => acc + e.averageMs, 0) / reflexHistory.length
        )
      : null;

  const latestRank = latestReflex ? getRankForMs(latestReflex.averageMs) : null;

  const featuredArticles = ALL_ARTICLES.slice(0, 4);

  const handleArticleClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="space-y-12 sm:space-y-16">
      {/* Section 1: Hero + Interactive Test Stage (dominant single focal anchor) */}
      <section aria-labelledby="hero-title" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h1
              id="hero-title"
              className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight"
            >
              Reaction Time Test
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2">
              Test your visual reflexes in milliseconds online free. Wait for green, react across five rounds, and track your average, consistency, and percentile locally.
            </p>
          </div>

          {/* Workspace toolbar: Mode switcher + Sound toggle */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="tablist"
              aria-label="Test mode"
              className="inline-flex items-center p-1 rounded-lg bg-slate-200/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'click'}
                onClick={() => setMode('click')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  mode === 'click'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <MousePointerClick className="w-3.5 h-3.5" aria-hidden="true" />
                Click / Tap
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'spacebar'}
                onClick={() => setMode('spacebar')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  mode === 'spacebar'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
                Spacebar
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'aim'}
                onClick={() => setMode('aim')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  mode === 'aim'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                Aim Trainer
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? 'Mute sound cues' : 'Enable sound cues'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  Sound On
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  Sound Off
                </>
              )}
            </button>
          </div>
        </div>

        {/* Interactive Arena */}
        {mode === 'aim' ? (
          <AimTrainer soundEnabled={soundEnabled} onSaveSession={onSaveSession} />
        ) : (
          <ReactionArena
            mode={mode}
            soundEnabled={soundEnabled}
            onSaveSession={onSaveSession}
          />
        )}

        {/* Quick Personal Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] px-4 py-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">Latest 5-Round Avg</p>
            <p className="text-xl font-mono font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {latestReflex ? `${latestReflex.averageMs} ms` : '—'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] px-4 py-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">Best Single Round</p>
            <p className="text-xl font-mono font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {bestOverall !== null ? `${bestOverall} ms` : '—'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] px-4 py-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">All-Time Reflex Avg</p>
            <p className="text-xl font-mono font-semibold tabular-nums text-slate-900 dark:text-white mt-0.5">
              {avgAllReflex !== null ? `${avgAllReflex} ms` : '—'}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] px-4 py-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">Estimated Rank</p>
            <p
              className={`text-sm sm:text-base font-semibold mt-1 truncate ${
                latestRank ? latestRank.accentClass : 'text-slate-900 dark:text-white'
              }`}
            >
              {latestRank ? latestRank.label : 'Complete 1 set'}
            </p>
          </div>
        </div>
      </section>

      {/* Subtle AdSense placeholder */}
      <AdPlaceholder slotLabel="Responsive Banner · 728×90 / Mobile 320×100" format="banner" />

      {/* Section 2: History Chart + Percentile Curve */}
      <section aria-labelledby="stats-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2
                id="stats-heading"
                className="text-lg font-semibold text-slate-900 dark:text-white"
              >
                Session History
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Saved locally in your browser · Last {Math.min(20, history.length)} sessions plotted
              </p>
            </div>
            {history.length > 0 && (
              <div>
                {confirmClear ? (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-400">Clear all?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onClearHistory();
                        setConfirmClear(false);
                      }}
                      className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white font-medium"
                    >
                      Yes, clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClear(false)}
                      className="px-2.5 py-1 rounded-md border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Clear History
                  </button>
                )}
              </div>
            )}
          </div>

          <HistoryChart entries={history} />

          {history.length > 0 && (
            <div className="mt-5 border-t border-slate-200 dark:border-slate-800 pt-4 overflow-x-auto">
              <table className="w-full text-left text-xs min-w-[440px]">
                <thead>
                  <tr className="text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2 pr-3 font-medium">Mode</th>
                    <th className="py-2 pr-3 font-medium">Average</th>
                    <th className="py-2 pr-3 font-medium">Best</th>
                    <th className="py-2 pr-3 font-medium">Median</th>
                    <th className="py-2 pr-3 font-medium">Spread</th>
                    <th className="py-2 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
                  {history.slice(0, 6).map((item) => (
                    <tr key={item.id} className="text-slate-700 dark:text-slate-300">
                      <td className="py-2 pr-3 font-sans">
                        {item.mode === 'aim'
                          ? `Aim (${item.accuracyPct ?? 100}%)`
                          : item.mode === 'spacebar'
                            ? 'Spacebar'
                            : 'Click / Tap'}
                      </td>
                      <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white">
                        {item.averageMs} ms
                      </td>
                      <td className="py-2 pr-3">{item.bestMs} ms</td>
                      <td className="py-2 pr-3">{item.medianMs} ms</td>
                      <td className="py-2 pr-3">±{item.consistencyMs} ms</td>
                      <td className="py-2 text-right font-sans text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {formatShortDate(item.timestamp)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Percentile Estimate
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              How your latest reflex average compares to typical browser results
            </p>
          </div>

          <PercentileChart userMs={latestReflex ? latestReflex.averageMs : null} />

          <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex justify-between">
              <span>Pro Reflex Tier</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">&lt; 165 ms</span>
            </div>
            <div className="flex justify-between">
              <span>Esports Fast</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">165 – 199 ms</span>
            </div>
            <div className="flex justify-between">
              <span>Above Average</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">200 – 234 ms</span>
            </div>
            <div className="flex justify-between">
              <span>Average Adult</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">235 – 275 ms</span>
            </div>
            <div className="flex justify-between">
              <span>Mobile / Fatigued</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-slate-200">276+ ms</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Reference Guides Grid */}
      <section aria-labelledby="guides-heading" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2
              id="guides-heading"
              className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
            >
              Reflex Science &amp; Training Guides
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              In-depth articles covering benchmarks, sleep, age curves, gaming setup, and daily exercises.
            </p>
          </div>
          <a
            href="/blog"
            onClick={(e) => handleArticleClick(e, '/blog')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            View all 10 guides
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {featuredArticles.map((article) => (
            <a
              key={article.slug}
              href={`/blog/${article.slug}`}
              onClick={(e) => handleArticleClick(e, `/blog/${article.slug}`)}
              className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] p-5 hover:border-blue-400 dark:hover:border-blue-600 transition-colors flex flex-col justify-between"
            >
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {article.category} · {article.readTime}
                </p>
                <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-white mt-1.5 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                  {article.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {article.excerpt}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 mt-4">
                Read article
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Section 4: FAQ Accordion (What is a good reaction time?) */}
      <section aria-labelledby="faq-heading" className="max-w-3xl space-y-5">
        <div>
          <h2
            id="faq-heading"
            className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Answers about what counts as a good reaction time, hardware lag, and how our scoring works.
          </p>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-medium text-slate-900 dark:text-white hover:text-blue-700 dark:hover:text-blue-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <p className="pb-4 text-sm text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
