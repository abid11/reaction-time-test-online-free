import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ALL_ARTICLES } from '../data/blogIndex';
import { AdPlaceholder } from '../components/AdPlaceholder';

interface BlogListPageProps {
  onNavigate: (path: string) => void;
}

const CATEGORIES = ['All', 'Benchmarks', 'Science', 'Training', 'Gaming', 'Health'] as const;

export function BlogListPage({ onNavigate }: BlogListPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filtered =
    selectedCategory === 'All'
      ? ALL_ARTICLES
      : ALL_ARTICLES.filter((a) => a.category === selectedCategory);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
          Reaction Time Blog &amp; Research Guides
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
          Ten comprehensive, evidence-based guides exploring human reflex limits, gaming performance, sleep, caffeine, age norms, and practical drills.
        </p>
      </div>

      {/* Interactive Category Filter */}
      <div
        role="tablist"
        aria-label="Filter articles by topic"
        className="flex flex-wrap items-center gap-1.5"
      >
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'bg-white dark:bg-[#0F141E] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Articles Grid (Zero-pill unboxed metadata) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((article) => (
          <a
            key={article.slug}
            href={`/blog/${article.slug}`}
            onClick={(e) => handleNav(e, `/blog/${article.slug}`)}
            className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F141E] p-6 hover:border-blue-400 dark:hover:border-blue-600 transition-colors flex flex-col justify-between"
          >
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {article.category} · {article.readTime} · {article.publishedDate}
              </p>
              <h2 className="text-lg sm:text-xl font-semibold text-slate-900 dark:text-white mt-2 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                {article.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-2.5 leading-relaxed">
                {article.excerpt}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 mt-5">
              Read full guide
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </a>
        ))}
      </div>

      <AdPlaceholder slotLabel="In-Feed Display Ad Unit" format="banner" />
    </div>
  );
}
